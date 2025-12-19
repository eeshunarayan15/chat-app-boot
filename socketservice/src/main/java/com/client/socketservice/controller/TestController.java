package com.client.socketservice.controller;

import com.client.socketservice.dto.ChatRequest;
import com.client.socketservice.dto.ChatResponse;
import com.client.socketservice.dto.TestRequest;
import com.client.socketservice.dto.TestResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.scheduling.annotation.Scheduled;

import java.time.LocalDate;
import java.time.LocalDateTime;

@org.springframework.stereotype.Controller
@RequiredArgsConstructor
public class TestController {


    private  final SimpMessagingTemplate simpMessagingTemplate;

    @MessageMapping("/ping")
    @SendTo("/topic/ping")
    public TestResponse pingCheck(TestRequest testRequest) {

        System.out.println("Received request" + testRequest.getData());

        TestResponse recived = TestResponse.builder()
                .data("Recived")
                .build();
        return recived;
    }

//    @SendTo("/topic/scheduled")
//    @Scheduled(fixedDelay = 2000)
//    public void  sendPeriodic() {
//        System.out.println("Sending periodic request");
//   simpMessagingTemplate.convertAndSend("/topic/scheduled", "Periodic message send"+System.currentTimeMillis());
//    }


    @MessageMapping("/chat/{room}")
    @SendTo("/topic/message/{room}")
    public ChatResponse chatResponse (@DestinationVariable String room, ChatRequest chatRequest){

        ChatResponse chatResponse = ChatResponse.builder()
                .name(chatRequest.getName())
                .message(chatRequest.getMessage())
                .timeStamp(String.valueOf(LocalDateTime.now()))
                .build();
        System.out.println(chatResponse);

        return chatResponse;
    }




    @MessageMapping("/privateChat/{room}/{userId}")
//    @SendTo("/topic/privateMessage/{room}/{userId}")
    public void privateChatResponse (@DestinationVariable String room,@DestinationVariable String userId, ChatRequest chatRequest){

        ChatResponse chatResponse = ChatResponse.builder()
                .name(chatRequest.getName())
                .message(chatRequest.getMessage())
                .timeStamp(String.valueOf(LocalDateTime.now()))
                .build();
        System.out.println(chatResponse);
//
//        return chatResponse;
   simpMessagingTemplate.convertAndSendToUser(userId,"/queue/privateMessage/"+room, chatResponse);

    }



}
